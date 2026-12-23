import { useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useTransform,
  animate,
  useReducedMotion,
} from "motion/react";
import { ArrowUpRight, MessagesSquare, X } from "lucide-react";
import { content, models, rental, plans, downPayment } from "./content";
const cost = (plan: (typeof plans)[number]) =>
  downPayment + plan.pay * plan.weeks;
const baseCost = Math.min(...plans.map(cost));
const day = 86400000;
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
  ].filter(Boolean).join(" ");
}
const calendar = new Intl.DateTimeFormat("ru-RU", {
  timeZone: "UTC",
  day: "numeric",
  month: "long",
  year: "numeric",
});
const money = (n: number) => Math.round(n).toLocaleString("ru-RU") + " ₽";
export function useOffer() {
  const [bike, choose] = useState(models[0]);
  const [buy, mode] = useState(false),
    [id, setId] = useState(0),
    [requestedDays, setDays] = useState(1),
    [custom, setCustom] = useState(false),
    [base, update] = useState(today);
  useEffect(() => {
    const id = setInterval(() => update(today()), 15000);
    return () => clearInterval(id);
  }, []);
  const maxDays = buy ? 90 : 20;
  const days = Math.min(requestedDays, maxDays);
  const date = new Date(Date.parse(base) + days * day)
    .toISOString()
    .slice(0, 10);
  const plan = plans[id],
    weekly = buy ? plan.pay : rental.daily * 7,
    deposit = buy ? downPayment : rental.deposit,
    due = buy ? deposit : deposit + weekly,
    total = cost(plan);
  const end =
    buy && date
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
    maxDays,
    days,
    setDays,
    custom,
    setCustom,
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
        Получение<b>{calendar.format(Date.parse(o.date))}</b>
      </div>
      <div>
        {o.buy ? "Первый взнос" : "Возвратный залог"}
        <b>{money(o.deposit)}</b>
      </div>
      <div>
        В неделю
        <b>
          <Count value={o.weekly} />
        </b>
      </div>
      {o.buy ? (
        <>
          <div>
            {quantity(o.plan.weeks, "платёж", "платежа", "платежей")}
            <b>{money(o.total - o.deposit)}</b>
          </div>
          <div>
            Всего за выкуп
            <b>
              <Count value={o.total} />
            </b>
          </div>
          <div className="premium">
            Переплата<b>{money(o.total - baseCost)}</b>
          </div>
          <p>Сравнение с самым дешёвым выкупом за {money(baseCost)}.</p>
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
            Взнос входит в стоимость. Первый платёж через неделю после выдачи.
            {o.end && " Последний платёж — " + o.end + "."}
          </p>
        </>
      ) : (
        <p>
          {rental.daily}р в день, оплачивается залог {rental.deposit / 1000}{" "}
          тысяч и первая неделя
        </p>
      )}
      <div>
        При получении<b>{money(o.due)}</b>
      </div>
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
  return (
    <div className="terms">
      <div className="eyebrow">Выберите тариф · Демо</div>
      <h2 className="modes">
        <button
          type="button"
          aria-pressed={!o.buy}
          onClick={() => o.mode(false)}
        >
          Аренда
        </button>
        <span>или</span>
        <button type="button" aria-pressed={o.buy} onClick={() => o.mode(true)}>
          выкуп
        </button>
        ?
      </h2>
      <label>
        Модель
        <select
          id="model"
          name="model"
          value={o.bike}
          onChange={(e) => o.choose(e.target.value)}
        >
          {models.map((m) => (
            <option key={m}>{m}</option>
          ))}
        </select>
      </label>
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
              {money(p.pay)} / нед.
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
        <small role="alert">Выберите дату начиная с завтра</small>
      )}
    </div>
  );
}
export const today = () =>
  new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Moscow" }).format(
    new Date(),
  );
export function Pickup({ o }: { o: Offer }) {
  const labels = ["Завтра", "Послезавтра", "Через 3 дня", "Через 4 дня"];
  const text = "Через " + quantity(o.days, "день", "дня", "дней");
  return (
    <fieldset className="pickup">
      <legend>Дата получения · {calendar.format(Date.parse(o.date))}</legend>
      <input type="hidden" name="start" value={o.date} />
      <div>
        {labels.map((v, i) => (
          <button
            type="button"
            key={v}
            aria-pressed={!o.custom && o.days === i + 1}
            onClick={() => {
              o.setDays(i + 1);
              o.setCustom(false);
            }}
          >
            {v}
          </button>
        ))}
        <button
          type="button"
          aria-pressed={o.custom}
          onClick={() => {
            if (!o.custom) o.setDays(5);
            o.setCustom(true);
          }}
        >
          Другая дата
        </button>
      </div>
      {o.custom && (
        <>
          <output>{text}</output>
          <input
            aria-label="Дней до получения"
            aria-valuetext={text}
            type="range"
            min="1"
            max={o.maxDays}
            value={o.days}
            onChange={(e) => o.setDays(+e.target.value)}
          />
        </>
      )}
    </fieldset>
  );
}
const faq = [
  ["Какие документы нужны?", "Подготовьте паспорт."],
  [
    "Кто оплачивает ремонт?",
    "Мы предоставляем услугу ремонта. Ремонт платный, его оплачивает клиент. Остановитесь в безопасном месте и сообщите менеджеру, что произошло и где вы находитесь.",
  ],
  [
    "Можно ли выкупить велосипед?",
    `Да. Сроки выкупа — ${plans.map((p) => buyoutTerm(p.weeks)).join(", ")}. Для сравнения тарифов считаем месяц равным 30 дням. Точные даты указаны в графике платежей. Первоначальный взнос ${money(downPayment)} уже входит в стоимость.`,
  ],
  [
    "Где заряжать аккумулятор?",
    "Дома, соблюдая инструкцию производителя. Используйте штатное зарядное устройство.",
  ],
  [
    "Где находится офис?",
    `${content.city}, ${content.address}`,
  ],
  [
    "Возвращается ли залог?",
    `Да, залог ${money(rental.deposit)} за аренду возвращается на условиях договора.`,
  ],
  [
    "Чем выкуп отличается от аренды?",
    "После аренды велосипед возвращается в парк. После выполнения условий договора выкупа он переходит в вашу собственность.",
  ],
];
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
  const [open, set] = useState(false),
    [msg, notify] = useState("");
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    function close(e: PointerEvent) {
      if (!ref.current?.contains(e.target as Node)) set(false);
    }
    function esc(e: KeyboardEvent) {
      if (e.key === "Escape") set(false);
    }
    window.addEventListener("pointerdown", close);
    window.addEventListener("keydown", esc);
    return () => {
      window.removeEventListener("pointerdown", close);
      window.removeEventListener("keydown", esc);
    };
  }, []);
  return (
    <div ref={ref} className="social">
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
                  : notify(name + " · Демо. Контакт парка ещё не добавлен.")
              }
            >
              {name}
              <ArrowUpRight size={16} />
            </button>
          ))}
          <p role="status">{msg}</p>
        </motion.div>
      )}
      <button
        aria-label="Связаться с парком"
        aria-expanded={open}
        onClick={() => {
          set(!open);
          notify("");
        }}
      >
        {open ? <X /> : <MessagesSquare />}
      </button>
    </div>
  );
}
