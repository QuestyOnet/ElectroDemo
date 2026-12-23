import { useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useTransform,
  animate,
  useReducedMotion,
} from "motion/react";
import { ArrowUpRight, MessagesSquare, X } from "lucide-react";
import {
  longTerm,
  models,
  durations,
  rental,
  plans,
  downPayment,
} from "./content";
const cost = (plan: (typeof plans)[number]) =>
  downPayment + plan.pay * plan.weeks;
const baseCost = Math.min(...plans.map(cost));
const day = 86400000;
const plural = new Intl.PluralRules("ru");
function quantity(count: number, one: string, few: string, many: string) {
  const unit = plural.select(count);
  return count + " " + (unit === "one" ? one : unit === "few" ? few : many);
}
const weeks = (count: number) => quantity(count, "неделя", "недели", "недель");
const calendar = new Intl.DateTimeFormat("ru-RU", {
  timeZone: "UTC",
  day: "numeric",
  month: "long",
  year: "numeric",
});
function rentalDays(start: string, months: number) {
  const date = new Date(start);
  const last = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + months + 1, 0),
  );
  last.setUTCDate(Math.min(date.getUTCDate(), last.getUTCDate()));
  return (last.getTime() - date.getTime()) / day;
}
const money = (n: number) => Math.round(n).toLocaleString("ru-RU") + " ₽";
export function useOffer() {
  const [bike, choose] = useState(models[0]);
  const [buy, mode] = useState(false),
    [id, setId] = useState(0),
    [months, setMonths] = useState("13"),
    [term, rent] = useState(""),
    [days, setDays] = useState(1),
    [custom, setCustom] = useState(false),
    [base, update] = useState(today);
  useEffect(() => {
    const id = setInterval(() => update(today()), 15000);
    return () => clearInterval(id);
  }, []);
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
  const choice = buy ? plan.name + " · " + weeks(plan.weeks) : term;
  const extended = !buy && term === longTerm;
  const validMonths =
    Number.isInteger(+months) &&
    +months >= 13 &&
    Number.isFinite(
      Date.UTC(
        new Date(date).getUTCFullYear(),
        new Date(date).getUTCMonth() + Number(months) + 1,
        0,
      ),
    );
  return {
    bike,
    choose,
    buy,
    mode,
    id,
    setId,
    term,
    rent,
    date,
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
    choice,
    months,
    setMonths,
    extended,
    validMonths,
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
  const count =
    !o.buy && o.term && (!o.extended || o.validMonths)
      ? rentalDays(
          o.date,
          o.extended
            ? Number(o.months)
            : rental.months[durations.indexOf(o.term)],
        )
      : 0;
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
        <>
          {count > 0 && (
            <div>
              За {quantity(count, "день", "дня", "дней")}
              <b>{money(count * rental.daily)}</b>
            </div>
          )}
          <p>
            {rental.daily}р в день, оплачивается залог {rental.deposit / 1000}{" "}
            тысяч и первая неделя
          </p>
        </>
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
      <div className="eyebrow">Тарифы · Демо</div>
      <h2 className="modes">
        <button
          type="button"
          aria-pressed={!o.buy}
          onClick={() => o.mode(false)}
        >
          Аренда
        </button>{" "}
        или{" "}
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
        <input type="hidden" name="duration" id="duration" value={o.choice} />
      )}
      {o.buy ? (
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
              <small>{weeks(p.weeks)}</small>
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
        ))
      ) : (
        <label>
          Срок аренды
          <select
            required
            id="duration"
            name="duration"
            aria-invalid={errors.includes("duration")}
            aria-describedby={
              errors.includes("duration") ? "durationError" : undefined
            }
            value={o.term}
            onChange={(e) => o.rent(e.target.value)}
          >
            <option value="">Выберите срок</option>
            {durations.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
        </label>
      )}
      {errors.includes("duration") && (
        <small id="durationError" role="alert">
          Выберите срок аренды
        </small>
      )}
      {o.extended && (
        <label>
          Количество месяцев
          <input
            type="number"
            min="13"
            step="1"
            id="months"
            name="months"
            required
            value={o.months}
            onChange={(e) => o.setMonths(e.target.value)}
            aria-invalid={!o.validMonths}
            aria-describedby={!o.validMonths ? "monthsError" : undefined}
          />
          {!o.validMonths && (
            <small role="alert" id="monthsError">
              Укажите целое число месяцев от 13
            </small>
          )}
        </label>
      )}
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
          Свой срок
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
            max="90"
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
    `Да. Сроки выкупа — ${plans.map((p) => weeks(p.weeks)).join(", ")}. Первоначальный взнос ${money(downPayment)} уже входит в стоимость.`,
  ],
  [
    "Где заряжать аккумулятор?",
    "Дома, соблюдая инструкцию производителя. Используйте штатное зарядное устройство.",
  ],
  [
    "Где находится офис?",
    "Москва, демонстрационная улица 5 корпус 1 строение 3",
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
