import { useEffect, useState } from "react";
import { useMenu } from "./useMenu";
import { Steps } from "./Steps";
import {
  motion,
  useMotionValue,
  useTransform,
  animate,
  useReducedMotion,
} from "motion/react";
import {
  ArrowUpRight, MessagesSquare, X, CalendarDays, Check, ChevronDown, KeyRound,
  Wallet, ShieldCheck, Banknote, CalendarRange, Coins, ReceiptText, CircleDollarSign,
} from "lucide-react";
import { content, modelColors, models, rental, plans, downPayment } from "./content";
const cost = (plan: (typeof plans)[number]) =>
  downPayment + plan.pay * plan.weeks;
const baseCost = Math.min(...plans.map(cost));
const day = 86400000;
const moscowDate = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Europe/Moscow",
});
export const today = () => moscowDate.format(new Date());
const plural = new Intl.PluralRules("ru");
function quantity(count: number, one: string, few: string, many: string) {
  const unit = plural.select(count);
  return count + " " + (unit === "one" ? one : unit === "few" ? few : many);
}
function buyoutTerm(weeks: number) {
  const days = weeks * 7;
  const months = Math.floor(days / 30);
  const remainder = days % 30;
  return [
    months && quantity(months, "месяц", "месяца", "месяцев"),
    remainder && quantity(remainder, "день", "дня", "дней"),
  ]
    .filter(Boolean)
    .join(" ");
}
const calendar = new Intl.DateTimeFormat("ru-RU", {
  timeZone: "UTC",
  day: "numeric",
  month: "long",
  year: "numeric",
});
const money = (n: number) => Math.round(n).toLocaleString("ru-RU") + " ₽";
const colorKey = "wenbox.u2.color";
function savedBike() {
  try {
    const color = localStorage.getItem(colorKey);
    return models.find((name) => modelColors[name].id === color) ?? models[0];
  } catch {
    return models[0];
  }
}
export function useOffer() {
  const [bike, setBike] = useState(savedBike);
  function choose(name: string) {
    setBike(name);
    try {
      localStorage.setItem(colorKey, modelColors[name].id);
    } catch {
      // Storage may be disabled. Keep the selection for this page.
    }
  }
  const [buy, mode] = useState(false),
    [id, setId] = useState(0),
    [days, setDays] = useState(1),
    [base, update] = useState(today);
  useEffect(() => {
    const refresh = () => update(today());
    const midnight = Date.parse(base + "T00:00:00+03:00") + day;
    const timer = window.setTimeout(refresh, midnight - Date.now());
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [base]);
  const date = new Date(Date.parse(base) + days * day)
    .toISOString()
    .slice(0, 10);
  const plan = plans[id],
    weekly = buy ? plan.pay : rental.daily * 7,
    deposit = buy ? downPayment : rental.deposit,
    due = buy ? deposit : deposit + weekly,
    total = cost(plan);
  const end = buy
    ? new Date(Date.parse(date) + plan.weeks * 7 * day).toLocaleDateString(
        "ru-RU",
        { timeZone: "UTC" },
      )
    : "";
  return {
    bike,
    choose,
    buy,
    mode,
    id,
    setId,
    date,
    days,
    setDays,
    plan,
    weekly,
    deposit,
    due,
    total,
    end,
  };
}
export type Offer = ReturnType<typeof useOffer>;
function Count({ value }: { value: number }) {
  const n = useMotionValue(value),
    label = useTransform(n, money),
    reduce = useReducedMotion();
  useEffect(() => {
    const a = animate(n, value, { duration: reduce ? 0 : 0.35 });
    return () => a.stop();
  }, [value, reduce, n]);
  return <motion.span>{label}</motion.span>;
}
export function Summary({ o }: { o: Offer }) {
  return (
    <div className="receipt">
      <div>
        <CalendarDays aria-hidden />
        Получение<b>{calendar.format(Date.parse(o.date))}</b>
      </div>
      <div className={o.buy ? undefined : "refundable"}>
        {o.buy ? <Coins aria-hidden /> : <ShieldCheck aria-hidden />}
        {o.buy ? "Первый взнос" : "Возвратный залог"}
        <b>
          <Count value={o.deposit} />
        </b>
      </div>
      <div>
        <Banknote aria-hidden />В неделю
        <b>
          <Count value={o.weekly} />
        </b>
      </div>
      {o.buy ? (
        <>
          <div>
            <CalendarRange aria-hidden />
            {quantity(o.plan.weeks, "платёж", "платежа", "платежей")}
            <b>
              <Count value={o.total - o.deposit} />
            </b>
          </div>
          <div>
            <ReceiptText aria-hidden />
            Всего за выкуп
            <b>
              <Count value={o.total} />
            </b>
          </div>
          <div className="premium">
            <CircleDollarSign aria-hidden />
            Переплата
            <b>
              <Count value={o.total - baseCost} />
            </b>
          </div>
          <p>Сравнение с самым дешёвым выкупом за {money(baseCost)}</p>
          <details className="schedule">
            <summary>График платежей</summary>
            <ol tabIndex={0} aria-label="Еженедельные платежи">
              {Array.from({ length: o.plan.weeks }, (_, i) => {
                const time = Date.parse(o.date) + (i + 1) * 7 * day;
                return (
                  <li key={i}>
                    <time dateTime={new Date(time).toISOString().slice(0, 10)}>
                      {calendar.format(time)}
                    </time>
                    <b>{money(o.weekly)}</b>
                  </li>
                );
              })}
            </ol>
          </details>
          <div className="scalePay">
            <span style={{ width: (100 * o.deposit) / o.total + "%" }} />
          </div>
          <p>
            Взнос входит в стоимость
            <br />
            Первый платёж - через неделю после выдачи
            <br />
            Последний платёж - {o.end}
          </p>
        </>
      ) : (
        <p>
          {money(rental.daily)} в день
          <br />
          При получении вы оплачиваете первую неделю и вносите залог.
          <span className="refundNote">
            Залог возвращается на условиях договора.
          </span>
        </p>
      )}
      <div className="amountDue">
        <Wallet aria-hidden />
        При получении
        <b>
          <Count value={o.due} />
        </b>
      </div>
    </div>
  );
}
function BikeLabel({ name }: { name: string }) {
  const color = modelColors[name];
  return (
    <>
      <img
        alt=""
        src={import.meta.env.BASE_URL + "bike.webp"}
        data-model={color.id}
      />
      <span className="colorDot" style={{ backgroundColor: color.swatch }} />
      {name}
    </>
  );
}

function ModelPicker({ o }: { o: Offer }) {
  const { open, setOpen, container, trigger } = useMenu<HTMLDivElement>();
  const [active, setActive] = useState(0);
  function show() {
    setActive(models.indexOf(o.bike));
    setOpen(true);
  }
  function pick(name: string) {
    o.choose(name);
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  }
  return (
    <div className="modelPicker" ref={container}>
      <label id="modelLabel" htmlFor="modelChoice">
        Модель
      </label>
      <input type="hidden" name="model" id="model" value={o.bike} />
      <button
        id="modelChoice"
        ref={trigger}
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-controls="modelOptions"
        aria-activedescendant={open ? "bikeOption" + active : undefined}
        onClick={() => (open ? setOpen(false) : show())}
        onBlur={() => setOpen(false)}
        onKeyDown={(event) => {
          const key = event.key;
          if (open && (key === "Enter" || key === " ")) {
            event.preventDefault();
            pick(models[active]);
          } else if (["ArrowDown", "ArrowUp", "Home", "End"].includes(key)) {
            event.preventDefault();
            if (!open) show();
            else if (key === "Home") setActive(0);
            else if (key === "End") setActive(models.length - 1);
            else
              setActive(
                (active + (key === "ArrowDown" ? 1 : -1) + models.length) %
                  models.length,
              );
          }
        }}
      >
        <BikeLabel name={o.bike} />
        <ChevronDown size={18} aria-hidden />
      </button>
      <ul
        id="modelOptions"
        role="listbox"
        aria-labelledby="modelLabel"
        aria-hidden={!open}
      >
        {models.map((name, i) => (
          <li
            key={name}
            id={"bikeOption" + i}
            role="option"
            aria-selected={o.bike === name}
            data-active={active === i}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => pick(name)}
          >
            <BikeLabel name={name} />
            {o.bike === name && <Check size={18} aria-hidden />}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Pricing({
  offer: o,
  errors,
}: {
  offer: Offer;
  errors: string[];
}) {
  const brush = (
    <motion.i
      aria-hidden
      layoutId="tariffBrush"
      transition={{ duration: 0.35, ease: "easeInOut" }}
    />
  );
  return (
    <div className="terms">
      <Steps current="rates" />
      <h2 className="modes">
        <button
          type="button"
          aria-pressed={!o.buy}
          onClick={() => o.mode(false)}
        >
          {!o.buy && brush}
          <KeyRound aria-hidden />
          Аренда
        </button>
        <span>или</span>
        <button type="button" aria-pressed={o.buy} onClick={() => o.mode(true)}>
          {o.buy && brush}
          <Wallet aria-hidden />
          выкуп
        </button>
        ?
      </h2>
      <p className="modeHint" key={String(o.buy)}>
        {o.buy
          ? "Внесите первый взнос и оплачивайте велосипед частями по выбранному графику."
          : "Пользуйтесь велосипедом с еженедельной оплатой и возвратным залогом."}
      </p>
      <ModelPicker o={o} />
      <input type="hidden" name="mode" value={o.buy ? "Выкуп" : "Аренда"} />
      {o.buy && (
        <input
          type="hidden"
          name="duration"
          id="duration"
          value={o.plan.name + " · " + buyoutTerm(o.plan.weeks)}
        />
      )}
      {o.buy &&
        plans.map((p, i) => (
          <button
            type="button"
            className="plan"
            key={p.name}
            aria-pressed={i === o.id}
            onClick={() => o.setId(i)}
          >
            <span>
              {p.name}
              <small>{buyoutTerm(p.weeks)}</small>
            </span>
            <span>
              {money(p.pay)} / нед
              <small>Всего {money(cost(p))}</small>
              <small>
                {cost(p) === baseCost
                  ? "Без переплаты"
                  : "Переплата " + money(cost(p) - baseCost)}
              </small>
            </span>
          </button>
        ))}
      <Pickup o={o} />
      {errors.includes("start") && (
        <small role="alert">Выберите дату начиная с завтрашнего дня</small>
      )}
    </div>
  );
}
const weekday = new Intl.DateTimeFormat("ru-RU", {
  weekday: "short",
  timeZone: "UTC",
});
function Pickup({ o }: { o: Offer }) {
  const labels = ["Завтра", "Послезавтра", "Через 3 дня", "Через 4 дня"];
  return (
    <fieldset className="pickup">
      <legend>
        <CalendarDays size={18} aria-hidden />
        Дата получения · {calendar.format(Date.parse(o.date))}
      </legend>
      <input type="hidden" name="start" value={o.date} />
      <div>
        {labels.map((v, i) => {
          const date = new Date(Date.parse(o.date) + (i + 1 - o.days) * day);
          return (
            <button
              type="button"
              key={v}
              aria-label={v + ", " + calendar.format(date)}
              aria-pressed={o.days === i + 1}
              onClick={() => o.setDays(i + 1)}
            >
              <span>{weekday.format(date)}</span>
              <b>{date.getUTCDate()}</b>
              <span>{v}</span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

function RepairContacts() {
  return (
    <a className="repairContacts" href="#office-contact" aria-label="Контакты офиса">
      <svg viewBox="0 0 32 32" role="img" aria-label="Telegram">
        <circle cx="16" cy="16" r="16" fill="#229ed9" />
        <path
          fill="white"
          d="M6 15.3 24 8c1-.4 1.5.2 1.2 1.7L22.4 23c-.2 1.2-.9 1.5-2 .8l-6-4.4c-.8-.6-.8-1 0-1.8l6.3-6c.4-.5.2-.7-.4-.3l-9 5.8c-.5.3-1 .4-1.7.2L6 16.2c-.7-.2-.7-.6 0-.9Z"
        />
      </svg>
      <svg viewBox="0 0 32 32" role="img" aria-label="WhatsApp">
        <circle cx="16" cy="16" r="16" fill="#21c563" />
        <path
          d="M6 26l1.5-5A10 10 0 1 1 11 24.7Z"
          stroke="white"
          strokeWidth="1.8"
          fill="none"
        />
        <path
          fill="white"
          d="M12 10.4c.5 0 .8.2 1 .8l1.1 2.5c.3.8-.5 1.2-1 2 .9 1.7 2.2 2.9 4.1 3.6l1.2-1.5c.3-.3.6-.3 1-.1l2.5 1.2c.4.2.3 1.5-.3 2.2-2.6 3.3-11.4-2.6-11.4-8 0-1.6 1-2.7 1.8-2.7Z"
        />
      </svg>
      <svg viewBox="0 0 32 32" role="img" aria-label="ВКонтакте">
        <rect width="32" height="32" rx="9" fill="#07f" />
        <path
          fill="white"
          d="M4.6 9.5h4c.3 5.6 2.8 8 4.8 8.6V9.5h3.8v4.9c2.1-.2 4.3-2.5 5.1-4.9H26c-.6 3-3.1 5.5-4.8 6.5 1.7.8 4.6 3 5.8 6.6h-4.2c-.9-2.3-3-4.1-5.6-4.4v4.4h-.5C9.6 22.6 5 18 4.6 9.5Z"
        />
      </svg>
      <svg viewBox="0 0 32 32" role="img" aria-label="MAX">
        <defs>
          <linearGradient id="max-color" x2="1" y2="1">
            <stop stopColor="#0ccfff" />
            <stop offset=".5" stopColor="#275aff" />
            <stop offset="1" stopColor="#9136ef" />
          </linearGradient>
        </defs>
        <rect width="32" height="32" rx="9" fill="url(#max-color)" />
        <path
          fill="white"
          fillRule="evenodd"
          d="M16 5a11 11 0 1 1-5 20.8c-2.2 1.1-5 1.4-5.5-.1-.5-2 .8-3.9.1-6.7A11 11 0 0 1 16 5Zm0 5a6 6 0 0 0-5.7 8c.4 1 .4 2 .1 3.4 1.2.2 2.1-.2 2.8-.6A6 6 0 1 0 16 10Z"
        />
      </svg>
    </a>
  );
}
const faq = [
  ["Какие документы нужны?", "Подготовьте оригинал паспорта"],
  [
    "Кто оплачивает ремонт?",
    <>
      Ремонт платный.
      <br />
      Стоимость можно уточнить в офисе.
      <RepairContacts />
    </>,
  ],
  [
    "Можно ли выкупить электровелосипед?",
    <>
      Да, наш сервис предлагает разные модели электровелосипедов и широкий выбор
      сроков выкупа
      <br />
      Для сравнения тарифов считаем месяц равным 30 дням
      <br />
      Точные даты указаны в графике платежей
      <br />
      Первоначальный взнос {money(downPayment)} уже входит в стоимость
    </>,
  ],
  [
    "Где заряжать аккумулятор?",
    <>
      Заряжать аккумулятор можно в любом безопасном месте, где есть розетка на
      220 В
      <br />
      Используйте штатное зарядное устройство и следуйте{" "}
      <a
        href="https://tech-iq.ru/upload/iblock/6ad/ivdnoo138z8lk2bbxqnsn5tagqrpe5px.pdf#page=8"
        target="_blank"
        rel="noopener noreferrer"
      >
        инструкции по эксплуатации Wenbox U2 Pro (PDF, стр. 8)
      </a>
    </>,
  ],
  [
    "Где находится офис?",
    <>
      Вы можете найти нас по адресу <a href="#collection">{content.address}</a>
    </>,
  ],
  [
    "Возвращается ли залог?",
    `Да, залог ${money(rental.deposit)} за аренду возвращается на условиях договора`,
  ],
  [
    "Чем выкуп отличается от аренды?",
    "После аренды вы возвращаете велосипед в офис, а после выполнения условий договора выкупа он переходит в вашу собственность",
  ],
] as const;
export function FAQ() {
  return (
    <section className="benefits faq">
      <div className="eyebrow">Пример условий · Демо</div>
      <h2>Частые вопросы</h2>
      {faq.map(([q, a]) => (
        <details key={q}>
          <summary>{q}</summary>
          <p>{a}</p>
        </details>
      ))}
    </section>
  );
}
const channels: Record<string, string> = {
  ВКонтакте: "",
  Telegram: "",
  MAX: "",
  WhatsApp: "",
};
export function Extras() {
  const { open, setOpen, container, trigger } = useMenu<HTMLDivElement>();
  const [msg, notify] = useState("");
  return (
    <div ref={container} className="social" id="office-contact">
      <button
        ref={trigger}
        aria-label="Связаться"
        aria-expanded={open}
        onClick={() => {
          setOpen(!open);
          notify("");
        }}
      >
        {open ? <X size={18} /> : <MessagesSquare size={18} />}
        Связаться
      </button>
      {open && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {Object.entries(channels).map(([name, url]) => (
            <button
              key={name}
              onClick={() =>
                url
                  ? window.open(url, "_blank", "noopener")
                  : notify(name + " · Контакт офиса ещё не добавлен")
              }
            >
              {name}
              <ArrowUpRight size={16} />
            </button>
          ))}
          <p role="status">{msg}</p>
        </motion.div>
      )}
    </div>
  );
}
