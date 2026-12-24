import { Summary, Pricing, today, calendar, money, type Offer } from "./Offer";
import {
  useEffect,
  useRef,
  useState,
  useLayoutEffect,
  type FormEvent,
  type CSSProperties,
} from "react";
import { useInView } from "motion/react";
import {
  ArrowUpRight,
  ArrowDown,
  Check,
  ChevronDown,
  Flag,
  Info,
  LockKeyhole,
  Mail,
  MessageSquare,
  Pencil,
  Phone,
  UserRound,
  X,
  Zap,
  Bike,
} from "lucide-react";
import { modelColors, type Copy } from "./content";
import { charge, validPhone, formatPhone } from "./charge";
import { Steps } from "./Steps";
import "./booking.css";

const names = ["name", "tel", "email", "comments"] as const;
type Field = (typeof names)[number];
const icons = [UserRound, Phone, Mail, MessageSquare];
const quick = [
  "Хочу тест-драйв",
  "Нужна консультация",
  "Есть вопросы по выкупу",
];

function Battery({ percent, pulse }: { percent: number; pulse: number }) {
  const full = percent === 100;
  const color = full
    ? "#73e6a4"
    : percent < 30
      ? "#d39953"
      : percent < 70
        ? "#ff903f"
        : "#ffca55";
  const label = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = label.current!;
    const start = Number(el.textContent);
    const time = performance.now();
    let frame: number;
    function tick(now: number) {
      const f = matchMedia("(prefers-reduced-motion: reduce)").matches
        ? 1
        : Math.min(1, Math.max(0, (now - time) / 220));
      el.textContent = String(Math.round(start + (percent - start) * f));
      if (f < 1) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [percent]);
  return (
    <div
      className="charge"
      role="progressbar"
      aria-label="Заряд заявки"
      aria-valuenow={percent}
      style={{ "--power": color } as CSSProperties}
    >
      <div>
        {full ? "Заряжено на 100%!" : "Заряд заявки"}
        <b>
          <span ref={label}>0</span>%
        </b>
      </div>
      <div className="cell">
        <span style={{ width: percent + "%" }} />
        <i key={pulse} />
        {full && <Zap size={17} fill="currentColor" />}
      </div>
    </div>
  );
}

function Order({ o }: { o: Offer }) {
  const color = modelColors[o.bike];
  return (
    <div className="orderTicket">
      <img
        className="orderBike"
        src={import.meta.env.BASE_URL + "bike.webp"}
        data-model={color.id}
        alt=""
      />
      <div>
        <strong>{o.bike}</strong>
        <span>
          <i style={{ background: color.swatch }} />
          {color.name}
        </span>
        <span>{o.buy ? "Выкуп · " + o.plan.name : "Аренда"}</span>
      </div>
      <a href="#rates" aria-label="Изменить тариф">
        <Pencil size={18} />
      </a>
      <div className="orderTotal">
        <span>{calendar.format(Date.parse(o.date))}</span>
        <b>{money(o.due)} при получении</b>
      </div>
    </div>
  );
}

function Bill({ o }: { o: Offer }) {
  const paper = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const printed = useInView(frame, { once: true, amount: 0.1 });
  useEffect(() => {
    const node = paper.current!;
    const wrapper = frame.current!;
    const resize = new ResizeObserver(() => {
      wrapper.style.height = node.offsetHeight + "px";
    });
    resize.observe(node);
    return () => resize.disconnect();
  }, []);
  return (
    <div className="billFrame" ref={frame}>
      <div className="bill" ref={paper} data-printed={printed}>
        <p className="selectedBike">{o.bike}</p>
        <h3>{o.buy ? o.plan.name : "Аренда"}</h3>
        <Summary o={o} />
        <span className="barcode" aria-hidden="true" />
      </div>
    </div>
  );
}
export default function Booking({ t, offer: o }: { t: Copy; offer: Offer }) {
  const [values, update] = useState({
    name: "",
    tel: "",
    email: "",
    comments: "",
  });
  const [errors, set] = useState<string[]>([]);
  const [state, change] = useState("idle");
  const [active, edit] = useState("");
  const [pulse, flash] = useState(0);
  const [optional, expand] = useState(false);
  const [demo, explain] = useState(false);
  const [attempt, retry] = useState(0);
  const result = useRef<HTMLDivElement>(null);
  const textarea = useRef<HTMLTextAreaElement>(null);
  const name = values.name.trim(),
    phone = values.tel.trim(),
    email = values.email.trim();
  const valid = {
    name: /^\p{L}[\p{L}’'.-]*(?:\s+\p{L}[\p{L}’'.-]*)+$/u.test(name),
    tel: validPhone(phone),
    email: !email || /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/i.test(email),
    comments: true,
  };
  const ready = valid.name && valid.tel && valid.email && o.date > today();
  const percent = charge(name, phone, valid.name, valid.tel, ready, active);
  const full = percent === 100;
  const done = state === "done";
  useEffect(() => {
    change("idle");
    set((prev) => prev.filter((x) => x !== "start"));
  }, [o.bike, o.buy, o.id, o.date]);
  useEffect(() => {
    if (!active) return;
    const id = setTimeout(() => edit(""), 900);
    return () => clearTimeout(id);
  }, [values, active]);
  useEffect(() => {
    if (state === "busy") {
      const timer = setTimeout(() => change("confirmed"), 950);
      return () => clearTimeout(timer);
    }
    if (state === "confirmed") {
      const timer = setTimeout(() => change("done"), 350);
      return () => clearTimeout(timer);
    }
    if (done) result.current?.focus();
  }, [state, o.bike, o.buy, o.id, o.date, done]);
  useLayoutEffect(() => {
    const area = textarea.current;
    if (area && optional) {
      area.style.height = "auto";
      area.style.height = area.scrollHeight + 2 + "px";
    }
  }, [values.comments, optional, done]);
  useLayoutEffect(() => {
    if (!attempt) return;
    const id = errors[0];
    const target =
      id === "start"
        ? document.querySelector<HTMLElement>(".pickup button")
        : document.getElementById(id);
    target?.focus();
    if (target && !matchMedia("(prefers-reduced-motion: reduce)").matches)
      target.animate(
        [
          { translate: "0" },
          { translate: "-4px" },
          { translate: "4px" },
          { translate: "-2px" },
          { translate: "0" },
        ],
        250,
      );
  }, [attempt]);
  function write(field: Field, value: string) {
    update((prev) => ({ ...prev, [field]: value }));
    edit(field);
    set((prev) => prev.filter((x) => x !== field));
    if (field === "comments" || field === "email") flash((x) => x + 1);
  }
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (state !== "idle") return;
    edit("");
    const bad: string[] = names.filter((key) => !valid[key]);
    if (o.date <= today()) bad.unshift("start");
    set(bad);
    if (bad.length) {
      if (!valid.email) expand(true);
      retry((n) => n + 1);
      return;
    }
    change("busy");
  }
  function field(key: Field) {
    const i = names.indexOf(key),
      Icon = icons[i],
      bad = errors.includes(key);
    const props = {
      id: key,
      name: key,
      value: key === "tel" ? values.tel || "+7" : values[key],
      required: i < 2,
      placeholder: " ",
      "aria-invalid": bad,
      "aria-describedby": bad ? key + "Error" : undefined,
      onBlur: () => edit(""),
      onChange: (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
      ) => {
        const el = e.currentTarget,
          raw = el.value;
        if (key !== "tel") return write(key, raw);
        if (raw.startsWith("+") && !raw.startsWith("+7") && raw.length > 1)
          return;
        const formatted = formatPhone(raw);
        const pos = el.selectionStart ?? raw.length;
        const remaining = raw.slice(pos).replace(/\D/g, "").length;
        const count = Math.max(1, formatted.replace(/\D/g, "").length - remaining);
        write(key, formatted === "+7" ? "" : formatted);
        if (raw !== formatted) {
          let caret = 0,
            seen = 0;
          while (caret < formatted.length && seen < count)
            if (/\d/.test(formatted[caret++])) seen++;
          el.value = formatted;
          el.setSelectionRange(caret, caret);
        }
      },
    };
    return (
      <div key={key} className="entry">
        <div className="entryBox">
          <Icon size={18} aria-hidden />
          {key === "comments" ? (
            <textarea {...props} rows={2} ref={textarea} />
          ) : (
            <input
              {...props}
              type={key === "name" ? "text" : key}
              inputMode={key === "tel" ? "tel" : undefined}
              onPaste={key === "tel" ? (event) => {
                const text = event.clipboardData.getData("text").trim();
                if (text.replace(/\D/g, "").length < 10) return;
                event.preventDefault();
                if (/^(?:[78])?\d{10}$/.test(text.replace(/\D/g, "")) &&
                    validPhone(formatPhone(text)) && /^\+?[\d() -]+$/.test(text))
                  write("tel", formatPhone(text));
              } : undefined}
              autoComplete={key}
              autoCapitalize={key === "name" ? "words" : "none"}
              enterKeyHint={key === "tel" && !optional ? "done" : "next"}
            />
          )}
          <label htmlFor={key}>{t.fields[i]}</label>
          {values[key] && (
            <>
              {values[key].trim() && valid[key] && (
                <Check className="validMark" size={17} aria-hidden />
              )}
              <button
                type="button"
                className="erase"
                aria-label={"Очистить поле «" + t.fields[i] + "»"}
                onClick={() => {
                  write(key, "");
                  document.getElementById(key)?.focus();
                }}
              >
                <X size={16} />
              </button>
            </>
          )}
        </div>
        {bad && (
          <small id={key + "Error"} role="alert">
            {t.errors[i]}
          </small>
        )}
        {key === "comments" && (
          <span className="commentCount">
            Символов: {Array.from(values.comments).length}
          </span>
        )}
      </div>
    );
  }
  return (
    <form id="rates" className="split" noValidate onSubmit={submit}>
      <Pricing offer={o} errors={errors} />
      <Bill o={o} />
      <div id="contacts">
        <Steps current="contacts" />
        <div className="bookingGrid">
          <div className="bookingInfo">
            <div className="routeStep">
              Шаг 3 из 3<span />
              <Flag size={17} aria-hidden />
            </div>
            <h3>Оставить заявку {full && <Check aria-hidden />}</h3>
            <button
              className="demoBadge"
              type="button"
              aria-expanded={demo}
              aria-controls="demoText"
              onClick={() => explain(!demo)}
            >
              <Info size={15} />
              Деморежим
            </button>
            <p id="demoText" hidden={!demo}>
              {t.demo}
            </p>
            {!done && <Order o={o} />}
          </div>
          <div className="bookingPanel" data-full={full} data-state={state}>
            {!done && (
              <>
                <Battery percent={percent} pulse={pulse} />
                <fieldset disabled={state !== "idle"} className="contactFields">
                  {field("name")}
                  {field("tel")}
                  <button
                    type="button"
                    className="expandFields"
                    aria-expanded={optional}
                    aria-controls="moreFields"
                    onClick={() => expand(!optional)}
                  >
                    Дополнительно
                    <ChevronDown size={18} />
                  </button>
                  <div id="moreFields" hidden={!optional}>
                    {field("email")}
                    {field("comments")}
                    <div className="commentTags">
                      {quick.map((text) => (
                        <button
                          type="button"
                          key={text}
                          aria-pressed={values.comments.split("\n").includes(text)}
                          onClick={() => {
                            const lines = values.comments ? values.comments.split("\n") : [];
                            const index = lines.indexOf(text);
                            if (index < 0) lines.push(text);
                            else lines.splice(index, 1);
                            write("comments", lines.join("\n"));
                          }}
                        >
                          {text}
                        </button>
                      ))}
                    </div>
                  </div>
                </fieldset>
                <div
                  className="sendWrap"
                  style={{ "--charge": percent + "%" } as CSSProperties}
                >
                  <button
                    className="cta"
                    type="submit"
                    disabled={state !== "idle"}
                  >
                    {state === "confirmed" ? (
                      <Check size={26} aria-label="Проверка пройдена" />
                    ) : state === "busy" ? (
                      <>
                        {t.busy}
                        <Bike className="movingBike" size={24} />
                      </>
                    ) : (
                      <>
                        {t.submit}
                        <ArrowUpRight size={20} />
                      </>
                    )}
                  </button>
                  {full && (
                    <span className="sparks" aria-hidden>
                      ✦
                    </span>
                  )}
                </div>
                <div className="privacy">
                  <LockKeyhole size={14} /> Данные остаются в браузере
                </div>
              </>
            )}
            <div role="status">
              {done && (
                <div className="verified" tabIndex={-1} ref={result}>
                  <svg className="seal" viewBox="0 0 64 64" aria-hidden>
                    <circle cx="32" cy="32" r="29" />
                    <path d="M18 32l10 10 18-21" />
                  </svg>
                  <p>{t.done}</p>
                  <img
                    className="orderBike"
                    src={import.meta.env.BASE_URL + "bike.webp"}
                    alt={o.bike}
                    data-model={modelColors[o.bike].id}
                  />
                  <strong>{o.bike}</strong>
                  <span className="stamp">ПРОВЕРЕНО</span>
                  <p>Деморежим. Заявка не отправлена, бронь не создана.</p>
                  <div className="bookingNext">
                    <a className="cta" href="#office">
                      Посмотреть офис <ArrowDown size={18} />
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        change("idle");
                        requestAnimationFrame(() =>
                          document.getElementById("name")?.focus(),
                        );
                      }}
                    >
                      {t.edit}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
